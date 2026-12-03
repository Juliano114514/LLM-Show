package fl.ik
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.Matrix;
   import flash.geom.Point;
   import flash.net.*;
   
   public class IKShapeTree extends IKSubTree
   {
      
      private var m_contourPointArray:Array = new Array();
      
      private var m_instanceName:String = "";
      
      private var m_instance:DisplayObjectContainer = null;
      
      private var m_contour:Contour = null;
      
      private var m_sprite:Sprite = new Sprite();
      
      private var m_lineSprite:Sprite = new Sprite();
      
      public function IKShapeTree(param1:String)
      {
         super();
         setName(param1);
         IKUtils.print("created IKShapeTree, name: " + param1);
      }
      
      override public function getType() : String
      {
         return "shape";
      }
      
      public function getInstance() : DisplayObjectContainer
      {
         return this.m_instance;
      }
      
      public function setInstance(param1:DisplayObjectContainer) : *
      {
         this.m_instance = param1;
      }
      
      public function loadXML(param1:XMLList) : *
      {
         var _loc9_:XML = null;
         var _loc10_:XMLList = null;
         var _loc11_:* = undefined;
         var _loc12_:* = undefined;
         var _loc15_:int = 0;
         var _loc16_:IKShapeNode = null;
         var _loc17_:ContourPoint = null;
         var _loc18_:int = 0;
         var _loc19_:int = 0;
         var _loc20_:int = 0;
         var _loc21_:IKShapeNode = null;
         IKUtils.print("IKShapeTree::loadXML");
         this.m_instanceName = param1.attribute("instanceName");
         var _loc2_:String = param1.attribute("springsEnabled");
         _loc2_ = _loc2_.toLowerCase();
         var _loc3_:Boolean = _loc2_ == "true" ? true : false;
         setSpringsEnabled(_loc3_);
         var _loc4_:XMLList = param1.elements("Contour");
         var _loc5_:int = _loc4_.length();
         this.m_contour = new Contour();
         this.m_contour.loadXML(_loc4_,0);
         var _loc6_:XMLList = param1.elements("connections");
         var _loc7_:int = 0;
         var _loc8_:ContourPoint = null;
         for each(_loc9_ in _loc6_.elements())
         {
            _loc8_ = new ContourPoint();
            _loc8_.loadXML(_loc9_);
            _loc15_ = _loc8_.numConnections();
            if(_loc15_ == 0)
            {
               _loc8_.setPoint(this.m_contour.getPoint(3 * _loc7_));
            }
            this.m_contourPointArray.push(_loc8_);
            _loc7_++;
         }
         _loc10_ = param1.elements("shapeNode");
         _loc11_ = _loc10_.length();
         IKUtils.ASSERT(_loc11_ == 1,"invalid number of shape tree root nodes: " + _loc11_);
         _loc12_ = 0;
         while(_loc12_ < _loc11_)
         {
            _loc16_ = new IKShapeNode();
            if(_loc12_ == 0)
            {
               setRootNode(_loc16_);
               _loc16_.loadXML(_loc10_[0]);
               _loc16_.hSetTree(this);
               _loc16_.computeLocalMatrices();
            }
            _loc12_++;
         }
         var _loc13_:int = int(this.m_contourPointArray.length);
         var _loc14_:int = 0;
         while(_loc14_ < _loc13_)
         {
            _loc17_ = this.m_contourPointArray[_loc14_];
            _loc18_ = _loc17_.numConnections();
            _loc19_ = 0;
            while(_loc19_ < _loc18_)
            {
               _loc20_ = _loc17_.getConnectionLineIndex(_loc19_);
               if(_loc20_ >= 0)
               {
                  _loc21_ = this.findNodeWithID(_loc20_);
                  if(_loc21_ != null)
                  {
                     _loc17_.setNodeForConnection(_loc19_,_loc21_);
                  }
               }
               _loc19_++;
            }
            _loc14_++;
         }
         if(this.m_contour != null)
         {
            this.m_contour.setContourPoints(this.m_contourPointArray,0);
         }
      }
      
      public function findNodeWithID(param1:int) : IKShapeNode
      {
         var enumNodeFunc:Function = null;
         var id:int = param1;
         enumNodeFunc = function(param1:IKJoint):*
         {
            var _loc2_:IKShapeNode = IKShapeNode(param1);
            if(_loc2_.getID() == id)
            {
               theFoundNode = _loc2_;
            }
         };
         var theFoundNode:IKShapeNode = null;
         enumNodes(enumNodeFunc);
         return theFoundNode;
      }
      
      override public function attachElements(param1:DisplayObjectContainer) : *
      {
         var elt:DisplayObject = null;
         var nKids:int = 0;
         var i:int = 0;
         var stage:DisplayObjectContainer = param1;
         this.m_sprite.addChild(this.m_lineSprite);
         if(stage is Stage)
         {
            elt = IKJoint.findElementWithName(stage,this.m_instanceName);
         }
         else
         {
            elt = stage.getChildByName(this.m_instanceName);
            if(elt == null)
            {
               try
               {
                  elt = stage[this.m_instanceName];
               }
               catch(e:*)
               {
                  elt = null;
               }
            }
         }
         if(elt != null)
         {
            if(elt is DisplayObjectContainer)
            {
               this.m_instance = DisplayObjectContainer(elt);
               nKids = this.m_instance.numChildren;
               i = 0;
               while(i < nKids)
               {
                  this.m_instance.removeChildAt(0);
                  i++;
               }
               this.m_instance.addChild(this.m_sprite);
            }
            else
            {
               stage.addChild(this.m_sprite);
            }
         }
         else
         {
            IKUtils.print("could not find instance named: " + this.m_instanceName);
         }
         this.draw();
      }
      
      override public function findJointForInstance(param1:Object, param2:Point = null) : IKJoint
      {
         if(param2 == null)
         {
            return null;
         }
         if(this.m_instance == null)
         {
            return null;
         }
         if(param1.parent == null)
         {
            return null;
         }
         if(this.m_instance != param1.parent)
         {
            return null;
         }
         var _loc3_:Matrix = this.m_instance.transform.matrix;
         var _loc4_:Point = _loc3_.transformPoint(param2);
         return this.hitTestNodes(getRootJoint(),_loc4_);
      }
      
      public function hitTestNodes(param1:IKJoint, param2:Point) : IKJoint
      {
         var _loc8_:IKJoint = null;
         var _loc9_:IKJoint = null;
         var _loc3_:Point = param1.getPos();
         var _loc4_:Point = _loc3_.subtract(param2);
         var _loc5_:* = _loc4_.length;
         if(_loc5_ <= 10)
         {
            return param1;
         }
         var _loc6_:int = param1.childCount();
         var _loc7_:* = 0;
         while(_loc7_ < _loc6_)
         {
            _loc8_ = param1.getChildAt(_loc7_);
            _loc9_ = this.hitTestNodes(_loc8_,param2);
            if(_loc9_ != null)
            {
               return _loc9_;
            }
            _loc7_++;
         }
         return null;
      }
      
      override public function draw() : void
      {
         var _loc4_:Vector.<IGraphicsData> = null;
         if(this.m_sprite == null)
         {
            return;
         }
         var _loc1_:Graphics = this.m_sprite.graphics;
         var _loc2_:Graphics = this.m_lineSprite.graphics;
         _loc1_.clear();
         _loc2_.clear();
         _loc1_.lineStyle(1);
         _loc2_.lineStyle(2);
         var _loc3_:Matrix = new Matrix();
         if(this.m_instance != null)
         {
            _loc3_ = this.m_instance.transform.matrix;
            _loc3_.invert();
         }
         if(this.m_contour != null)
         {
            _loc4_ = new Vector.<IGraphicsData>();
            this.m_contour.draw(_loc3_,_loc4_);
            _loc1_.drawGraphicsData(_loc4_);
         }
      }
   }
}

