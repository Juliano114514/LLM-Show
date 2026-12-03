package fl.ik
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.Matrix;
   import flash.geom.Point;
   import flash.net.*;
   
   public class IKShapeNode extends IKJoint
   {
      
      private var m_buildID:int = -1;
      
      private var m_tree:IKShapeTree = null;
      
      private var m_worldMat:Matrix = new Matrix();
      
      public function IKShapeNode()
      {
         super();
      }
      
      public function getTree() : IKShapeTree
      {
         return this.m_tree;
      }
      
      public function setTree(param1:IKShapeTree) : *
      {
         this.m_tree = param1;
      }
      
      override public function getInstance() : DisplayObject
      {
         if(this.m_tree == null)
         {
            return null;
         }
         return this.m_tree.getInstance();
      }
      
      public function hSetTree(param1:IKShapeTree) : *
      {
         var _loc4_:IKShapeNode = null;
         this.setTree(param1);
         var _loc2_:int = this.childCount();
         var _loc3_:* = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = IKShapeNode(getChildAt(_loc3_));
            _loc4_.hSetTree(param1);
            _loc3_++;
         }
      }
      
      public function loadXML(param1:XML) : *
      {
         var x:* = undefined;
         var y:* = undefined;
         var name:String = null;
         var boneName:String = null;
         var matList:XMLList = null;
         var matLen:* = undefined;
         var nodeList:XMLList = null;
         var nKids:* = undefined;
         var i:* = undefined;
         var bone:IKBone = null;
         var matNode:XML = null;
         var a:Number = NaN;
         var b:Number = NaN;
         var c:Number = NaN;
         var d:Number = NaN;
         var tx:Number = NaN;
         var ty:Number = NaN;
         var worldMat:Matrix = null;
         var childNode:XML = null;
         var child:IKShapeNode = null;
         var xmlNode:XML = param1;
         try
         {
            this.m_buildID = xmlNode.attribute("buildID");
            x = xmlNode.attribute("xPt");
            y = xmlNode.attribute("yPt");
            name = xmlNode.attribute("name");
            setName(name);
            boneName = xmlNode[0].attribute("ikBoneName");
            if(boneName.length > 0)
            {
               bone = getBone();
               bone.setName(boneName);
            }
            subLoadXML(xmlNode);
            matList = xmlNode.child("Matrix");
            matLen = matList.length();
            if(matLen > 0)
            {
               matNode = matList[0];
               a = Number(matNode.attribute("a"));
               b = Number(matNode.attribute("b"));
               c = Number(matNode.attribute("c"));
               d = Number(matNode.attribute("d"));
               tx = Number(matNode.attribute("tx"));
               ty = Number(matNode.attribute("ty"));
               worldMat = new Matrix(a,b,c,d,tx,ty);
               this.setWorldMatrix(worldMat);
            }
            nodeList = xmlNode.elements("shapeNode");
            nKids = nodeList.length();
            i = 0;
            while(i < nKids)
            {
               childNode = nodeList[i];
               child = new IKShapeNode();
               child.loadXML(childNode);
               addChild(child);
               i++;
            }
         }
         catch(e:Error)
         {
            IKUtils.error("error in IKShapeNode::loadXML, " + e.message);
         }
      }
      
      override internal function getID() : int
      {
         return this.m_buildID;
      }
      
      override internal function getWorldMatrix() : Matrix
      {
         return this.m_worldMat.clone();
      }
      
      override internal function setWorldMatrix(param1:Matrix) : void
      {
         this.m_worldMat = param1.clone();
      }
      
      override internal function getPos() : Point
      {
         return new Point(this.m_worldMat.tx,this.m_worldMat.ty);
      }
      
      override internal function setPos(param1:Number, param2:Number) : void
      {
         this.m_worldMat.tx = param1;
         this.m_worldMat.ty = param2;
      }
      
      override internal function findJointForInstance(param1:Object, param2:Point = null) : IKJoint
      {
         if(param2 == null)
         {
            return null;
         }
         var _loc3_:IKJoint = null;
         var _loc4_:IKShapeTree = this.getTree();
         if(_loc4_ != null)
         {
            _loc3_ = _loc4_.findJointForInstance(param1,param2);
         }
         return _loc3_;
      }
      
      override internal function draw(param1:Graphics) : void
      {
         var _loc5_:* = undefined;
         var _loc6_:Matrix = null;
         var _loc7_:Point = null;
         var _loc8_:IKJoint = null;
         var _loc9_:Point = null;
         var _loc10_:IKJoint = null;
         var _loc2_:IKShapeTree = this.getTree();
         if(_loc2_ != null)
         {
            _loc5_ = _loc2_.getInstance();
            if(_loc5_ == null)
            {
               return;
            }
            _loc6_ = _loc5_.transform.matrix;
            _loc6_.invert();
            _loc7_ = this.getPos();
            _loc7_ = _loc6_.transformPoint(_loc7_);
            param1.drawCircle(_loc7_.x,_loc7_.y,4);
            _loc8_ = this.getParent();
            if(_loc8_ != null)
            {
               _loc9_ = _loc8_.getPos();
               _loc9_ = _loc6_.transformPoint(_loc9_);
               param1.moveTo(_loc9_.x,_loc9_.y);
               param1.lineTo(_loc7_.x,_loc7_.y);
            }
         }
         var _loc3_:int = this.childCount();
         var _loc4_:* = 0;
         while(_loc4_ < _loc3_)
         {
            _loc10_ = getChildAt(_loc4_);
            _loc10_.draw(param1);
            _loc4_++;
         }
      }
   }
}

