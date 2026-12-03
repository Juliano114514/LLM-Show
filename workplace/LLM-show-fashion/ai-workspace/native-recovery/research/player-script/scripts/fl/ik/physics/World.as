package fl.ik.physics
{
   import fl.ik.physics.pff.PffUtils;
   import flash.display.*;
   import flash.geom.Point;
   import flash.geom.Rectangle;
   
   public class World
   {
      
      private var m_pffLib:Object;
      
      private var m_id:*;
      
      private var m_sprite:Sprite;
      
      private var m_fps:int = 24;
      
      private var m_simSpeed:Number = 1;
      
      private var m_nStepsPerFrame:int = 0;
      
      private var m_stage:DisplayObjectContainer = null;
      
      private var m_pObjArray:Vector.<PhysObj> = new Vector.<PhysObj>();
      
      private var m_springArray:Array = new Array();
      
      private var m_jointArray:Array = new Array();
      
      private var m_drawSprings:Boolean = false;
      
      public function World(param1:Object, param2:DisplayObjectContainer)
      {
         super();
         this.m_pffLib = param1;
         this.m_id = param1.createWorld();
         this.m_sprite = new Sprite();
         param2.addChild(this.m_sprite);
         this.m_stage = param2;
         this.m_fps = 24;
         this.adjustStepsize();
      }
      
      public static function findElementWithName(param1:DisplayObjectContainer, param2:String) : DisplayObject
      {
         var nChildren:int;
         var iChild:int;
         var child:DisplayObject = null;
         var asset:DisplayObject = null;
         var dispObj:DisplayObjectContainer = param1;
         var name:String = param2;
         if(dispObj.name == name)
         {
            return dispObj;
         }
         nChildren = dispObj.numChildren;
         iChild = 0;
         while(iChild < nChildren)
         {
            child = dispObj.getChildAt(iChild);
            try
            {
               if(child is DisplayObjectContainer)
               {
                  asset = findElementWithName(DisplayObjectContainer(child),name);
                  if(asset != null)
                  {
                     return asset;
                  }
               }
               else if(child.name == name)
               {
                  return child;
               }
            }
            catch(e2:Error)
            {
            }
            iChild++;
         }
         return null;
      }
      
      public function enableCollisions(param1:Boolean) : void
      {
         this.m_pffLib.enableCollisions(this.m_id,param1);
      }
      
      public function collisionsEnabled() : Boolean
      {
         return this.m_pffLib.collisionsEnabled(this.m_id);
      }
      
      public function getSprite() : Sprite
      {
         return this.m_sprite;
      }
      
      public function getDrawSprings() : Boolean
      {
         return this.m_drawSprings;
      }
      
      public function loadFromXML(param1:XML) : void
      {
         var node:XML = null;
         var nodeName:String = null;
         var x:Number = NaN;
         var y:Number = NaN;
         var attrs:XMLList = null;
         var nCSpaces:int = 0;
         var i:int = 0;
         var csName:String = null;
         var c:String = null;
         var ic:int = 0;
         var flag:int = 0;
         var j:int = 0;
         var collides:Boolean = false;
         var phys:XML = param1;
         try
         {
            this.m_simSpeed = XMLUtil.getNumberAttribute(phys,XMLUtil.kAttrSimSpeed,1);
            this.m_fps = XMLUtil.getIntAttribute(phys,XMLUtil.kAttrFPS,24);
            this.adjustStepsize();
            for each(node in phys.elements())
            {
               nodeName = node.name();
               switch(nodeName)
               {
                  case XMLUtil.kTagGravity:
                     x = Number(node.attribute(XMLUtil.kAttrX));
                     y = Number(node.attribute(XMLUtil.kAttrY));
                     this.setGravity(new Point(x,y));
                     break;
                  case XMLUtil.kTagView:
                     this.m_drawSprings = XMLUtil.getBoolAttribute(node,XMLUtil.kAttrSprings,true);
                     break;
                  case XMLUtil.kTagCollideSpace:
                     attrs = node.attributes();
                     nCSpaces = attrs.length();
                     i = 0;
                     while(i < nCSpaces)
                     {
                        csName = "cs" + i;
                        c = node.attribute(csName);
                        ic = int(c);
                        flag = 1;
                        j = 0;
                        while(j < nCSpaces)
                        {
                           collides = (ic & flag) != 0;
                           this.setCollisionSpacesCollide(i,j,collides);
                           flag <<= 1;
                           j++;
                        }
                        i++;
                     }
                     break;
                  case XMLUtil.kTagRigidBody:
                     this.loadObjFromXML(node);
                     break;
                  case XMLUtil.kTagJoint:
                     this.loadJointFromXML(node);
                     break;
                  case XMLUtil.kTagSpring:
                     this.loadSpringFromXML(node);
                     break;
                  case XMLUtil.kTagFluid:
                     this.loadFluidFromXML(node);
               }
            }
         }
         catch(e:Error)
         {
            trace("PhysicsManager::loadXML: " + e.message);
         }
      }
      
      public function loadFluidFromXML(param1:XML) : void
      {
         var _loc10_:XML = null;
         var _loc11_:XML = null;
         var _loc12_:int = 0;
         var _loc13_:PhysObj = null;
         var _loc2_:Number = 0;
         var _loc3_:Number = 0;
         var _loc4_:XMLList = param1.child(XMLUtil.kTagOrigin);
         if(_loc4_ != null && _loc4_.length() > 0)
         {
            for each(_loc10_ in _loc4_.elements())
            {
               _loc2_ = XMLUtil.getIntAttribute(_loc10_,XMLUtil.kAttrX,0);
               _loc3_ = XMLUtil.getIntAttribute(_loc10_,XMLUtil.kAttrY,0);
            }
         }
         var _loc5_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrCellSize,0.1);
         var _loc6_:int = XMLUtil.getIntAttribute(param1,XMLUtil.kAttrRowDimen,3);
         var _loc7_:int = XMLUtil.getIntAttribute(param1,XMLUtil.kAttrColDimen,3);
         var _loc8_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrTimeStep,0.1);
         var _loc9_:XMLList = param1.child(XMLUtil.kTagEmitter);
         if(_loc9_ != null && _loc9_.length() > 0)
         {
            for each(_loc11_ in _loc9_.elements())
            {
               _loc12_ = XMLUtil.getIntAttribute(param1,XMLUtil.kAttrID,0);
               if(_loc12_ != 0)
               {
                  _loc13_ = this.getObjectFromBuildID(_loc12_);
               }
            }
         }
      }
      
      private function loadSpringFromXML(param1:XML) : void
      {
         var _loc2_:int = XMLUtil.getIntAttribute(param1,XMLUtil.kAttrObj0,-1);
         var _loc3_:int = XMLUtil.getIntAttribute(param1,XMLUtil.kAttrObj1,-1);
         if(_loc2_ < 0 && _loc3_ < 0)
         {
            trace("joint not attached to anything");
            return;
         }
         if(_loc2_ < 0)
         {
            _loc2_ = _loc3_;
            _loc3_ = -1;
         }
         var _loc4_:PhysObj = this.getObjectFromBuildID(_loc2_);
         var _loc5_:PhysObj = null;
         if(_loc3_ >= 0)
         {
            _loc5_ = this.getObjectFromBuildID(_loc3_);
         }
         var _loc6_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrX0);
         var _loc7_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrY0);
         var _loc8_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrX1);
         var _loc9_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrY1);
         var _loc10_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrLength);
         var _loc11_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrStrength);
         var _loc12_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrDamping);
         this.addSpring(_loc4_,new Point(_loc6_,_loc7_),_loc5_,new Point(_loc8_,_loc9_),_loc10_,_loc11_,_loc12_);
      }
      
      private function loadJointFromXML(param1:XML) : void
      {
         var _loc2_:* = XMLUtil.getStringAttribute(param1,XMLUtil.kAttrType);
         var _loc3_:Joint = null;
         if(_loc2_ == XMLUtil.kAttrPin)
         {
            _loc3_ = this.loadPinFromXML(param1);
         }
         else if(_loc2_ == XMLUtil.kAttrSlider)
         {
            _loc3_ = this.loadSliderFromXML(param1);
         }
         if(XMLUtil.getBoolAttribute(param1,XMLUtil.kAttrSpring))
         {
            _loc3_.enableSpring(true);
            _loc3_.setSpringStrength(XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrSpringStrength));
            _loc3_.setSpringDamping(XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrSpringDamping));
            _loc3_.setSpringDefaultValue(XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrSpringValue));
         }
      }
      
      public function loadPinFromXML(param1:XML) : Joint
      {
         var _loc12_:Number = NaN;
         var _loc13_:Number = NaN;
         var _loc2_:int = XMLUtil.getIntAttribute(param1,XMLUtil.kAttrObj0,-1);
         var _loc3_:int = XMLUtil.getIntAttribute(param1,XMLUtil.kAttrObj1,-1);
         if(_loc2_ < 0 && _loc3_ < 0)
         {
            trace("joint not attached to anything");
            return null;
         }
         if(_loc2_ < 0)
         {
            _loc2_ = _loc3_;
            _loc3_ = -1;
         }
         var _loc4_:PhysObj = this.getObjectFromBuildID(_loc2_);
         var _loc5_:PhysObj = null;
         if(_loc3_ >= 0)
         {
            _loc5_ = this.getObjectFromBuildID(_loc3_);
         }
         var _loc6_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrX0);
         var _loc7_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrY0);
         var _loc8_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrX1);
         var _loc9_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrY1);
         var _loc10_:Joint = this.addJoint(Joint.kJointTypePin,_loc4_,new Point(_loc6_,_loc7_),_loc5_,new Point(_loc8_,_loc9_));
         var _loc11_:Boolean = XMLUtil.getBoolAttribute(param1,XMLUtil.kAttrLimits,false);
         if(_loc11_)
         {
            if(XMLUtil.nodeHasAttribute(param1,XMLUtil.kAttrMinAngle) && XMLUtil.nodeHasAttribute(param1,XMLUtil.kAttrAngle))
            {
               _loc12_ = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrMinAngle);
               _loc13_ = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrAngle);
               _loc10_.setLimits(_loc12_,_loc13_);
               _loc10_.enableLimits(_loc11_);
            }
         }
         return _loc10_;
      }
      
      private function loadSliderFromXML(param1:XML) : Joint
      {
         var _loc2_:int = XMLUtil.getIntAttribute(param1,XMLUtil.kAttrObj0,-1);
         var _loc3_:int = XMLUtil.getIntAttribute(param1,XMLUtil.kAttrObj1,-1);
         if(_loc2_ < 0 && _loc3_ < 0)
         {
            trace("joint not attached to anything");
            return null;
         }
         if(_loc2_ < 0)
         {
            _loc2_ = _loc3_;
            _loc3_ = -1;
         }
         var _loc4_:PhysObj = this.getObjectFromBuildID(_loc2_);
         var _loc5_:PhysObj = null;
         if(_loc3_ >= 0)
         {
            _loc5_ = this.getObjectFromBuildID(_loc3_);
         }
         var _loc6_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrX0);
         var _loc7_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrY0);
         var _loc8_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrX1);
         var _loc9_:Number = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrY1);
         var _loc10_:Joint = this.addJoint(Joint.kJointTypeSlider,_loc4_,new Point(_loc6_,_loc7_),_loc5_,new Point(_loc8_,_loc9_));
         var _loc11_:String = XMLUtil.getStringAttribute(param1,XMLUtil.kAttrAxis,"x");
         _loc10_.setAxis(_loc11_);
         return _loc10_;
      }
      
      private function loadObjFromXML(param1:XML) : void
      {
         var _loc3_:XML = null;
         var _loc4_:String = null;
         var _loc5_:Number = NaN;
         var _loc6_:Number = NaN;
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         var _loc9_:int = 0;
         var _loc10_:Number = NaN;
         var _loc11_:Number = NaN;
         var _loc12_:Number = NaN;
         var _loc13_:PhysSprite = null;
         var _loc14_:String = null;
         var _loc15_:PhysObj = null;
         var _loc2_:Rectangle = null;
         for each(_loc3_ in param1.elements())
         {
            _loc4_ = _loc3_.name();
            switch(_loc4_)
            {
               case XMLUtil.kTagRect:
                  _loc5_ = Number(_loc3_.attribute(XMLUtil.kAttrXMin));
                  _loc6_ = Number(_loc3_.attribute(XMLUtil.kAttrYMin));
                  _loc7_ = Number(_loc3_.attribute(XMLUtil.kAttrXMax));
                  _loc8_ = Number(_loc3_.attribute(XMLUtil.kAttrYMax));
                  _loc2_ = new Rectangle(_loc5_,_loc6_,_loc7_ - _loc5_,_loc8_ - _loc6_);
            }
         }
         if(_loc2_ != null)
         {
            _loc9_ = XMLUtil.getIntAttribute(param1,XMLUtil.kAttrCollideType);
            _loc10_ = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrAngle);
            _loc11_ = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrPosX);
            _loc12_ = XMLUtil.getNumberAttribute(param1,XMLUtil.kAttrPosY);
            _loc13_ = new PhysSprite();
            _loc13_.graphics.beginFill(65280);
            _loc14_ = XMLUtil.getStringAttribute(param1,XMLUtil.kAttrAsset);
            if(_loc14_ != null && _loc14_.length > 0 && this.m_stage != null)
            {
               _loc13_.setAsset(findElementWithName(this.m_stage,_loc14_));
            }
            this.m_sprite.addChild(_loc13_);
            _loc13_.x = _loc11_;
            _loc13_.y = _loc12_;
            _loc13_.graphics.drawRect(_loc2_.topLeft.x,_loc2_.topLeft.y,1,1);
            _loc13_.graphics.drawRect(_loc2_.topLeft.x + _loc2_.width - 1,_loc2_.topLeft.y + _loc2_.height - 1,1,1);
            _loc13_.rotation = _loc10_ * 180 / Math.PI;
            _loc15_ = this.addPhysObj(_loc13_,new Point(),_loc9_);
            _loc15_.loadFromXML(param1);
            _loc13_.setPhysObj(_loc15_);
         }
      }
      
      public function getID() : *
      {
         return this.m_id;
      }
      
      public function getPFFLib() : Object
      {
         return this.m_pffLib;
      }
      
      public function getStepSize() : Number
      {
         return this.m_pffLib.getStepSize(this.m_id);
      }
      
      public function setStepSize(param1:Number) : void
      {
         this.m_pffLib.setStepSize(this.m_id,param1);
      }
      
      public function setGravity(param1:Point) : void
      {
         this.m_pffLib.setGravity(this.m_id,param1.x,param1.y);
      }
      
      public function getGravity() : Point
      {
         var _loc1_:* = this.m_pffLib.getGravity(this.m_id);
         return new Point(_loc1_[0],_loc1_[1]);
      }
      
      public function setDamping(param1:Number) : void
      {
         this.m_pffLib.setDamping(this.m_id,param1);
      }
      
      public function getDamping() : Number
      {
         return this.m_pffLib.getDamping(this.m_id);
      }
      
      public function setFPS(param1:int) : void
      {
         this.m_fps = param1;
         this.adjustStepsize();
      }
      
      public function getFPS() : int
      {
         return this.m_fps;
      }
      
      public function getStepsPerFrame() : int
      {
         return this.m_nStepsPerFrame;
      }
      
      public function step() : Number
      {
         return this.m_pffLib.step(this.m_id);
      }
      
      public function advanceFrames(param1:int = 1) : void
      {
         if(this.m_nStepsPerFrame <= 0)
         {
            trace("steps per frame: " + this.m_nStepsPerFrame + "!!!!!");
            return;
         }
         var _loc2_:int = 0;
         while(_loc2_ < this.m_nStepsPerFrame)
         {
            this.step();
            _loc2_++;
         }
      }
      
      public function getSimulationSpeed() : Number
      {
         return this.m_simSpeed;
      }
      
      public function setSimulationSpeed(param1:Number) : *
      {
         this.m_simSpeed = param1;
         this.adjustStepsize();
      }
      
      private function adjustStepsize() : void
      {
         var _loc1_:Number = this.getStepSize();
         var _loc2_:Number = this.m_simSpeed;
         var _loc3_:Number = this.m_fps / _loc2_;
         var _loc4_:Number = 1 / _loc3_;
         var _loc5_:Number = _loc3_ * _loc1_;
         var _loc6_:Number = 1 / _loc5_;
         var _loc7_:int = Math.ceil(_loc6_);
         var _loc8_:Number = _loc4_ / _loc7_;
         this.m_nStepsPerFrame = _loc7_;
         this.setStepSize(_loc8_);
      }
      
      public function updateAllObjects(param1:Boolean = false) : *
      {
         var _loc2_:Number = this.objectCount();
         var _loc3_:Number = 0;
         while(_loc3_ < _loc2_)
         {
            this.m_pObjArray[_loc3_].updateElement(param1);
            _loc3_++;
         }
      }
      
      public function addPhysObj(param1:DisplayObject, param2:Point, param3:int = 0, param4:Boolean = true) : PhysObj
      {
         var _loc5_:PhysObj = new PhysObj();
         _loc5_.create(this,param1,param2,param3,param4);
         this.m_pObjArray.push(_loc5_);
         return _loc5_;
      }
      
      public function addPhysObjFromIKNode(param1:DisplayObject, param2:Point, param3:Number, param4:Number, param5:int = 0) : PhysObj
      {
         if(param1 == null)
         {
            return null;
         }
         var _loc6_:PhysObj = this.addPhysObj(param1,param2,param5);
         var _loc7_:Number = 0.01 * 0.15 * param3;
         var _loc8_:Number = 0.01 * 4 * param4;
         var _loc9_:Number = 3 * _loc7_ * 10000;
         var _loc10_:Number = 1;
         var _loc11_:Number = 1;
         var _loc12_:Number = _loc8_ * 1;
         if(PffUtils.FPSign(_loc7_) == 0)
         {
            _loc10_ = 0;
         }
         _loc6_.setPoseStrength(_loc9_);
         _loc6_.setDynamicBlend(_loc10_);
         _loc6_.setDensity(_loc11_);
         _loc6_.setBodyDamping(_loc12_);
         _loc6_.setAssetName(param1.name);
         return _loc6_;
      }
      
      public function addPhysObjFromScratch(param1:Number, param2:Number, param3:Point, param4:Number, param5:int = 0) : PhysObj
      {
         var _loc6_:PhysObj = new PhysObj();
         _loc6_.createFromScratch(this,param1,param2,param3,param4,param5);
         this.m_pObjArray.push(_loc6_);
         return _loc6_;
      }
      
      public function removePhysObj(param1:PhysObj) : void
      {
         var _loc4_:PhysObj = null;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc2_:int = this.objectCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.m_pObjArray[_loc3_];
            if(_loc4_ == param1)
            {
               _loc5_ = this.getID();
               _loc6_ = _loc4_.getID();
               this.m_pffLib.removeRigidBody(_loc5_,_loc6_);
               this.m_pObjArray[_loc3_] = this.m_pObjArray[_loc2_ - 1];
               this.m_pObjArray.pop();
               return;
            }
            _loc3_++;
         }
      }
      
      public function objectCount() : Number
      {
         return this.m_pObjArray.length;
      }
      
      public function getObject(param1:int) : PhysObj
      {
         return this.m_pObjArray[param1];
      }
      
      public function getObjectByAssetName(param1:String) : PhysObj
      {
         var _loc4_:PhysObj = null;
         var _loc2_:int = this.objectCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getObject(_loc3_);
            if(_loc4_.getAssetName() == param1)
            {
               return _loc4_;
            }
            _loc3_++;
         }
         return null;
      }
      
      public function getObjectFromID(param1:*) : PhysObj
      {
         var _loc4_:PhysObj = null;
         var _loc2_:int = this.objectCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getObject(_loc3_);
            if(_loc4_.getID() == param1)
            {
               return _loc4_;
            }
            _loc3_++;
         }
         return null;
      }
      
      public function getJointFromID(param1:*) : *
      {
         var _loc4_:Joint = null;
         var _loc2_:int = this.jointCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getJoint(_loc3_);
            if(_loc4_.getID() == param1)
            {
               return _loc4_;
            }
            _loc3_++;
         }
         return null;
      }
      
      public function getObjectFromBuildID(param1:int) : PhysObj
      {
         var _loc4_:PhysObj = null;
         var _loc5_:Object = null;
         var _loc2_:int = this.objectCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = this.getObject(_loc3_);
            _loc5_ = _loc4_.getUserData();
            if(_loc5_ != null)
            {
               if(_loc5_[PhysObj.kBUD_BuildID] == param1)
               {
                  return _loc4_;
               }
            }
            _loc3_++;
         }
         return null;
      }
      
      public function collisionSpaceCount() : Number
      {
         return this.m_pffLib.collisionSpaceCount(this.m_id);
      }
      
      public function collisionSpacesCollide(param1:int, param2:int) : Boolean
      {
         return this.m_pffLib.spacesCollide(this.m_id,param1,param2) != 0 ? true : false;
      }
      
      public function setCollisionSpacesCollide(param1:Number, param2:Number, param3:Boolean) : void
      {
         this.m_pffLib.setSpacesCollide(this.m_id,param1,param2,param3);
      }
      
      public function addAngularSpring(param1:PhysObj, param2:PhysObj, param3:Number, param4:Number, param5:Number) : void
      {
         var _loc6_:int = param1.getID();
         var _loc7_:int = 0;
         if(param2 != null)
         {
            _loc7_ = param2.getID();
         }
         this.m_pffLib.addAngularSpring(this.m_id,_loc6_,_loc7_,param3,param4,param5);
      }
      
      public function addSpring(param1:PhysObj, param2:Point, param3:PhysObj, param4:Point, param5:Number, param6:Number, param7:Number) : Spring
      {
         var _loc8_:Spring = new Spring();
         var _loc9_:Point = new Point();
         if(param1 != null)
         {
            _loc9_ = param1.getCenterOfMass();
         }
         var _loc10_:Point = new Point();
         if(param3 != null)
         {
            _loc10_ = param3.getCenterOfMass();
         }
         var _loc11_:Point = param2.subtract(_loc9_);
         var _loc12_:Point = param4.subtract(_loc10_);
         _loc8_.create(this,param1,_loc11_,param3,_loc12_,param5,param6,param7);
         this.m_springArray.push(_loc8_);
         return _loc8_;
      }
      
      public function removeSpring(param1:Spring) : void
      {
         var _loc2_:int = this.springCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            if(this.m_springArray[_loc3_] == param1)
            {
               this.m_springArray[_loc3_] = this.m_springArray[_loc2_ - 1];
               this.m_springArray.pop();
               this.m_pffLib.removeSpring(this.getID(),param1.getID());
               return;
            }
            _loc3_++;
         }
      }
      
      public function getSpring(param1:int) : Spring
      {
         if(param1 < 0 || param1 >= this.springCount())
         {
            return null;
         }
         return this.m_springArray[param1];
      }
      
      public function springCount() : int
      {
         return this.m_pffLib.springCount(this.m_id);
      }
      
      public function drawSprings() : void
      {
         var _loc6_:Spring = null;
         var _loc7_:PhysObj = null;
         var _loc8_:PhysObj = null;
         var _loc9_:Point = null;
         var _loc10_:Point = null;
         if(!this.m_drawSprings)
         {
            return;
         }
         var _loc1_:Vector.<IGraphicsData> = new Vector.<IGraphicsData>();
         var _loc2_:Graphics = this.m_sprite.graphics;
         _loc2_.clear();
         _loc2_.lineStyle(1);
         var _loc3_:GraphicsPath = new GraphicsPath();
         _loc3_.winding = GraphicsPathWinding.NON_ZERO;
         _loc1_.push(_loc3_);
         var _loc4_:int = this.springCount();
         var _loc5_:int = 0;
         while(_loc5_ < _loc4_)
         {
            _loc6_ = this.getSpring(_loc5_);
            _loc7_ = _loc6_.getObject(0);
            _loc8_ = _loc6_.getObject(1);
            _loc9_ = _loc6_.getPoint(0);
            _loc10_ = _loc6_.getPoint(1);
            _loc9_ = _loc7_.objToWorld(_loc9_);
            if(_loc8_ != null)
            {
               _loc10_ = _loc8_.objToWorld(_loc10_);
            }
            _loc3_.moveTo(_loc9_.x,_loc9_.y);
            _loc3_.lineTo(_loc10_.x,_loc10_.y);
            _loc5_++;
         }
         _loc2_.drawGraphicsData(_loc1_);
      }
      
      public function addJoint(param1:int, param2:PhysObj, param3:Point, param4:PhysObj, param5:Point) : Joint
      {
         var _loc6_:Joint = new Joint();
         var _loc7_:Point = new Point();
         if(param2 != null)
         {
            _loc7_ = param2.getCenterOfMass();
         }
         var _loc8_:Point = new Point();
         if(param4 != null)
         {
            _loc8_ = param4.getCenterOfMass();
         }
         var _loc9_:Point = param3.subtract(_loc7_);
         var _loc10_:Point = param5.subtract(_loc8_);
         _loc6_.create(param1,this,param2,_loc9_,param4,_loc10_);
         this.m_jointArray.push(_loc6_);
         return _loc6_;
      }
      
      public function removeJoint(param1:Joint) : *
      {
         var _loc2_:int = this.jointCount();
         var _loc3_:int = 0;
         while(_loc3_ < _loc2_)
         {
            if(this.m_jointArray[_loc3_] == param1)
            {
               this.m_jointArray[_loc3_] = this.m_jointArray[_loc2_ - 1];
               this.m_jointArray.pop();
               this.m_pffLib.removeJoint(this.getID(),param1.getID());
               return;
            }
            _loc3_++;
         }
      }
      
      public function getJoint(param1:int) : Joint
      {
         if(param1 < 0 || param1 >= this.jointCount())
         {
            return null;
         }
         return this.m_jointArray[param1];
      }
      
      public function jointCount() : int
      {
         return this.m_pffLib.jointCount(this.m_id);
      }
      
      public function enableFriction(param1:Boolean) : void
      {
         this.m_pffLib.enableFriction(this.m_id,param1);
      }
      
      public function frictionEnabled() : Boolean
      {
         return this.m_pffLib.frictionEnabled(this.m_id);
      }
      
      public function drawJoints() : void
      {
         var _loc6_:Joint = null;
         var _loc7_:PhysObj = null;
         var _loc8_:PhysObj = null;
         var _loc9_:Point = null;
         var _loc1_:Vector.<IGraphicsData> = new Vector.<IGraphicsData>();
         var _loc2_:Graphics = this.m_sprite.graphics;
         _loc2_.clear();
         _loc2_.lineStyle(1);
         var _loc3_:GraphicsPath = new GraphicsPath();
         _loc3_.winding = GraphicsPathWinding.NON_ZERO;
         _loc1_.push(_loc3_);
         var _loc4_:int = this.jointCount();
         var _loc5_:int = 0;
         while(_loc5_ < _loc4_)
         {
            _loc6_ = this.getJoint(_loc5_);
            _loc7_ = _loc6_.getObject(0);
            _loc8_ = _loc6_.getObject(1);
            _loc9_ = _loc7_.objToWorld(_loc6_.getPosition(0));
            _loc3_.moveTo(_loc9_.x - 2,_loc9_.y - 2);
            _loc3_.lineTo(_loc9_.x + 2,_loc9_.y + 2);
            _loc3_.moveTo(_loc9_.x + 2,_loc9_.y - 2);
            _loc3_.lineTo(_loc9_.x - 2,_loc9_.y + 2);
            _loc5_++;
         }
         _loc2_.drawGraphicsData(_loc1_);
      }
   }
}

